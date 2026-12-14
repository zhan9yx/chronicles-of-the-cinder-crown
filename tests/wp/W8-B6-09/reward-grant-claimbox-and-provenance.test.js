/**
 * @file tests/wp/W8-B6-09/reward-grant-claimbox-and-provenance.test.js
 * W8-B6-09 Automated Verification Suite:
 *   1. 6+1 Full-Category Rare Reward Routing (`weapon`, `armor_relic`, `skill_art`,
 *      `rare_affix`, `title`, `signature_appearance`, `life_masterwork`) + semantic
 *      entrypoints (`grantFromEncounter`, `grantFromCrafting`, `grantFromProfession`,
 *      `grantFromWorldEvent`), unique `inst_*`, and `validateProvenanceStamp`.
 *   2. Astra P0-4 Remediation in `QuestService` + Full-Bag / Offline `ClaimBox` Overflow,
 *      Commit-After-Delivery Atomicity, and Idempotent Withdrawal (0 loss, 0 duplication).
 *   3. 4-Player Co-op Concurrent Race & Alt-Passport Anti-Farming on `world_unique`
 *      (strictly 1 entity minted + 4 shared witness discovery records; alt re-entry = 0 extra).
 *   4. Bred/Crafted Offspring Lineage (`parentInstanceIds`, `inheritsWorldUnique: false`),
 *      Immutable Custody Transfer (`transferItemCustody`), and `MechanicAffix` Anti-Recursion
 *      + `V19_ANTI_INFLATION_CAPS` Budget Clamping.
 *   5. Zero Static Circular Imports & Strict Copy/IP/Text Hygiene Gate (0 errors, 0 warnings).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
  createPassportId,
  createWorldId,
  createEncounterId,
  isValidIdentityId,
} from '../../../src/core/IdentityIds.js';
import {
  createDefaultRewardCatalog,
  formatProvenanceSummary,
} from '../../../src/core/RewardCatalog.js';
import {
  validateProvenanceStamp,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { InventoryService } from '../../../src/domain/inventory/InventoryService.js';
import { QuestService, normalizeRewardSpec } from '../../../src/domain/quests/index.js';
import {
  V19_ANTI_INFLATION_CAPS,
  MECHANIC_AFFIX_LIMITS,
  MechanicAffixRegistry,
  MechanicAffixTriggerGuard,
  ClaimBoxService,
  RewardGrantService,
  ensurePassportRewardSlices,
} from '../../../src/domain/rewards/index.js';
import {
  V19_ANTI_INFLATION_CAPS as RULES_ANTI_INFLATION_CAPS,
  evaluateBoundedMechanicAffixBonusesV20,
} from '../../../src/rules/CombatMathAndAffixLootV10.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function makeTestPassport(seedTag, displayName) {
  const passportId = createPassportId({ deterministicSeed: `w8_b6_09_pass_${seedTag}` });
  return ensurePassportRewardSlices(
    {
      version: 1,
      passportId,
      identity: { name: displayName },
    },
    passportId
  );
}

test('W8-B6-09.1: All 6+1 reward categories land in their true domain targets with unique inst_* and contract-valid ProvenanceStamp (0 scroll flattening)', () => {
  const worldId = createWorldId({ deterministicSeed: 'world_cinder_alpha_01' });
  const encounterId = createEncounterId({ deterministicSeed: 'enc_saltflat_apex_01' });
  const invService = new InventoryService({ defaultMaxSlots: 20 });

  const customBlueprintDef = {
    rewardId: 'rew_lif_t3_sluice_arch_blueprint',
    definitionVersion: 1,
    category: 'life_masterwork',
    subtype: 'architectural_blueprint',
    line: 'life',
    rarityTier: 3,
    defaultItemQuality: 'masterwork',
    provenanceClass: 'named_encounter',
    familyId: 'fam_lif_mill_irrigation_bp',
    uniqueScope: 'passport',
    binding: 'bind_on_learn',
    provenanceEligible: true,
    assetRefs: ['bp_mill_stone_sluice_arch_01'],
    balanceProfileId: 'bal_lif_t3_blueprint',
    nameKey: 'reward.lif.sluice_arch_blueprint.name',
    nameZh: '石拱水闸营造图',
    nameEn: 'Stone Sluice Arch Blueprint',
    descriptionKey: 'reward.lif.sluice_arch_blueprint.desc',
    descriptionZh: '修复磨坊支渠后整理的石拱分水闸营造图纸，可在领地建造水渠设施。',
    descriptionEn: 'Architectural sluice-gate blueprint unlocked after restoring the village canal.',
    lifeSpec: {
      lifeDomain: 'architecture',
      productionConstraints: ['cut_granite_blocks', 'mason_workdays'],
      breedableOrCraftable: true,
      offspringInheritsWorldUnique: false,
      zeroCostInfiniteCopy: false,
    },
    powerBudget: { sustainedDpsUpliftPct: 0 },
  };

  const catalog = createDefaultRewardCatalog([customBlueprintDef]);
  const rewardService = new RewardGrantService({
    rewardCatalog: catalog,
    inventoryService: invService,
    defaultWorldId: worldId,
    defaultWorldName: '灰湾晨星大陆',
    defaultWorldSeed: 'SECRET-RAW-SEED-9941-NEVER-LEAK',
  });

  const hero = makeTestPassport('hero_main', '沈青梭');
  rewardService.registerPassport(hero);

  // 1. WEAPON -> unique inst_* PortableItem + ProvenanceStamp in InventoryService & passport
  const wpnRes = rewardService.grantFromEncounter({
    opportunityId: encounterId,
    recipientPassportId: hero.passportId,
    recipientActorId: hero.passportId,
    rewardDefinitionId: 'rew_wpn_t4_cinder_bell_halberd',
    sourceQuestName: '深井古钟回响',
    sourceLocationName: '深井第三层祭坛',
    acquiredGameDay: 18,
  });
  assert.equal(wpnRes.ok, true);
  assert.equal(wpnRes.deliveryTarget, 'inventory');
  assert.ok(isValidIdentityId(wpnRes.receipt.grantedInstanceId, 'instance'));
  assert.equal(validateProvenanceStamp(wpnRes.receipt.provenance).ok, true);
  assert.equal(
    JSON.stringify(wpnRes.receipt.provenance).includes('SECRET-RAW-SEED-9941-NEVER-LEAK'),
    false,
    'Raw world seed must NEVER leak into ProvenanceStamp'
  );
  assert.equal(wpnRes.receipt.provenance.originSeedDigest.length, 4);
  assert.equal(invService.hasItem(hero.passportId, { instanceId: wpnRes.receipt.grantedInstanceId }), true);

  // 2. ARMOR_RELIC -> unique inst_* PortableItem + ProvenanceStamp
  const relRes = rewardService.grantFromEncounter({
    opportunityId: encounterId,
    recipientPassportId: hero.passportId,
    recipientActorId: hero.passportId,
    rewardDefinitionId: 'rew_rel_t3_ember_surface_signet',
    acquiredGameDay: 19,
  });
  assert.equal(relRes.ok, true);
  assert.equal(relRes.deliveryTarget, 'inventory');
  assert.ok(isValidIdentityId(relRes.portableItem.instanceId, 'instance'));
  assert.notEqual(relRes.portableItem.instanceId, wpnRes.portableItem.instanceId);
  assert.equal(validateProvenanceStamp(relRes.portableItem.provenance).ok, true);

  // 3. SKILL_ART -> direct progression.learnedSkillIds & recipeIds & professionProgress (0 bag scroll!)
  const slotsBeforeSkill = invService.getInventory(hero.passportId).length;
  const sklRes = rewardService.grantFromProfession({
    opportunityId: 'opp_old_tailor_apprenticeship',
    recipientPassportId: hero.passportId,
    rewardDefinitionId: 'rew_skl_t4_layered_cloak_tailoring',
    acquiredGameDay: 21,
  });
  assert.equal(sklRes.ok, true);
  assert.equal(sklRes.deliveryTarget, 'skill_unlock');
  assert.equal(hero.progression.learnedSkillIds.includes('skl_layered_cloak_tailoring'), true);
  assert.equal(hero.progression.recipeIds.includes('skl_layered_cloak_tailoring'), true);
  assert.equal(
    hero.progression.professionProgress.some(
      (p) => p.professionId === 'tailoring' && p.masteryFlags.includes('skl_layered_cloak_tailoring')
    ),
    true
  );
  assert.equal(invService.getInventory(hero.passportId).length, slotsBeforeSkill);

  // 4. RARE_AFFIX -> attached directly onto target weapon instanceId with bounded affix budget
  const afxRes = rewardService.grantFromCrafting({
    opportunityId: 'opp_runeforge_inscribe',
    recipientPassportId: hero.passportId,
    rewardDefinitionId: 'rew_afx_t2_shallow_stride',
    targetItemInstanceId: wpnRes.portableItem.instanceId,
    acquiredGameDay: 22,
  });
  assert.equal(afxRes.ok, true);
  const updatedHalberd = hero.possessions.inventory.find(
    (it) => it.instanceId === wpnRes.portableItem.instanceId
  );
  assert.ok(updatedHalberd);
  assert.deepEqual(updatedHalberd.mechanicAffixIds, ['afx_shallow_stride']);

  // 5. TITLE -> social titleIds unlock, strictly 1 active display title, 0 combat stats
  const ttl1 = rewardService.grantFromWorldEvent({
    opportunityId: 'opp_mill_water_accord',
    recipientPassportId: hero.passportId,
    rewardDefinitionId: 'rew_ttl_t2_mill_accord_mediator',
  });
  const ttl2 = rewardService.grantFromWorldEvent({
    opportunityId: 'opp_grand_banquet_host',
    recipientPassportId: hero.passportId,
    rewardDefinitionId: 'rew_ttl_t3_hundred_feast_chef',
  });
  assert.equal(ttl1.ok && ttl2.ok, true);
  assert.equal(ttl1.deliveryTarget, 'title_unlock');
  assert.equal(ttl2.unlockRecord.combatStatBonusTotal, 0);
  assert.deepEqual(hero.possessions.titleIds, [
    'rew_ttl_t2_mill_accord_mediator',
    'rew_ttl_t3_hundred_feast_chef',
  ]);
  assert.equal(hero.possessions.activeTitleId, 'rew_ttl_t2_mill_accord_mediator');
  const switchTitle = rewardService.setDisplayedTitle(hero, 'rew_ttl_t3_hundred_feast_chef');
  assert.equal(switchTitle.ok, true);
  assert.equal(hero.possessions.activeTitleId, 'rew_ttl_t3_hundred_feast_chef');

  // 6. SIGNATURE_APPEARANCE -> wardrobe unlock with permanentFullBodyGlow === false
  const appRes = rewardService.grantFromCrafting({
    opportunityId: 'opp_old_tailor_last_commission',
    recipientPassportId: hero.passportId,
    rewardDefinitionId: 'rew_app_t4_double_lined_travel_cloak',
  });
  assert.equal(appRes.ok, true);
  assert.equal(appRes.deliveryTarget, 'appearance_unlock');
  assert.equal(appRes.unlockRecord.permanentFullBodyGlow, false);
  assert.equal(
    hero.possessions.wardrobe.unlockedAppearanceIds.includes('rew_app_t4_double_lined_travel_cloak'),
    true
  );
  assert.equal(
    hero.possessions.wardrobe.unlockedGarmentIds.includes('garment_double_lined_travel_cloak_v1'),
    true
  );

  // 7. LIFE_MASTERWORK -> recipe, blueprint, companion, and heirloom seedling/tool
  const lifeRecipe = rewardService.grantFromProfession({
    opportunityId: 'opp_bakery_mentor',
    recipientPassportId: hero.passportId,
    rewardDefinitionId: 'rew_lif_t0_stone_hearth_sourdough',
  });
  assert.equal(lifeRecipe.ok, true);
  assert.equal(lifeRecipe.deliveryTarget, 'life_knowledge_unlock');
  assert.equal(hero.progression.recipeIds.includes('rew_lif_t0_stone_hearth_sourdough'), true);

  const lifeBp = rewardService.grantFromWorldEvent({
    opportunityId: 'opp_canal_repair',
    recipientPassportId: hero.passportId,
    rewardDefinitionId: 'rew_lif_t3_sluice_arch_blueprint',
  });
  assert.equal(lifeBp.ok, true);
  assert.equal(hero.progression.blueprintIds.includes('bp_mill_stone_sluice_arch_01'), true);

  const lifeComp = rewardService.grantFromEncounter({
    opportunityId: 'opp_saltflat_stray_fawn',
    recipientPassportId: hero.passportId,
    rewardDefinitionId: 'rew_lif_t3_white_eared_reedhorn_fawn',
  });
  assert.equal(lifeComp.ok, true);
  assert.equal(hero.possessions.companions.length, 1);
  assert.ok(isValidIdentityId(hero.possessions.companions[0].companionInstanceId, 'instance'));
  assert.equal(validateProvenanceStamp(hero.possessions.companions[0].provenance).ok, true);

  const lifeSeedling = rewardService.grantFromWorldEvent({
    opportunityId: 'opp_granny_qin_seed',
    recipientPassportId: hero.passportId,
    recipientActorId: hero.passportId,
    rewardDefinitionId: 'rew_lif_t2_drought_heirloom_seedling',
  });
  assert.equal(lifeSeedling.ok, true);
  assert.equal(lifeSeedling.deliveryTarget, 'inventory');
  assert.ok(isValidIdentityId(lifeSeedling.portableItem.instanceId, 'instance'));
});

test('W8-B6-09.2: Astra P0-4 QuestService atomic settlement order, unique item non-flattening, full-bag ClaimBox overflow & idempotent withdrawal', () => {
  const worldId = createWorldId({ deterministicSeed: 'world_p04_claimbox_02' });

  // A. Verify normalizeRewardSpec NEVER merges two distinct unique items sharing a base definition ID
  const spec = normalizeRewardSpec({
    goldGp: 50,
    items: [
      { id: 'potion_healing', quantity: 2 },
      { id: 'ring_signet_custom', unique: true, binding: 'bind_on_equip', metadata: { inscription: '北境誓约' } },
      { id: 'ring_signet_custom', unique: true, binding: 'tradable', metadata: { inscription: '南港潮音' } },
      { rewardId: 'rew_wpn_t2_marsh_reed_glaive' },
    ],
  });
  assert.equal(spec.items.length, 1);
  assert.equal(spec.uniqueItems.length, 2, 'Two unique rings must NOT collapse into quantity: 2');
  assert.equal(spec.rareRewards.length, 1);
  assert.equal(spec.rareRewards[0].rewardDefinitionId, 'rew_wpn_t2_marsh_reed_glaive');

  // B. Verify Commit-After-Delivery Atomicity: if external settlement fails, quest lock is NOT burned!
  let externalShouldFail = true;
  const questRollbackSvc = new QuestService({
    onDispatchRewardSettlement: () => {
      if (externalShouldFail) {
        return { ok: false, code: 'DOWNSTREAM_STORAGE_BUSY', message: '背包存储暂不可写' };
      }
      return { ok: true };
    },
  });
  questRollbackSvc.registerQuest({
    id: 'q_atomic_rollback_check',
    title: '石桥护送',
    stages: [
      {
        id: 's1',
        objectives: [{ id: 'o1', type: 'reach', targetId: 'stone_bridge', requiredCount: 1 }],
        rewards: { goldGp: 25, items: [{ id: 'ingot_iron', quantity: 2 }] },
      },
    ],
  });
  questRollbackSvc.acceptQuest({ questId: 'q_atomic_rollback_check' });
  questRollbackSvc.applyEvent({ type: 'reach', payload: { locationId: 'stone_bridge' } });

  const failedTurnIn = questRollbackSvc.turnInAndClaimReward({ questId: 'q_atomic_rollback_check' });
  assert.equal(failedTurnIn.ok, false);
  assert.equal(failedTurnIn.code, 'DOWNSTREAM_STORAGE_BUSY');
  assert.equal(questRollbackSvc.hasClaimedReward('q_atomic_rollback_check', 's1'), false);
  assert.equal(questRollbackSvc.getQuestState('q_atomic_rollback_check').status, 'READY_TO_TURN_IN');

  // Once downstream recovers, retry succeeds cleanly and locks permanently!
  externalShouldFail = false;
  const retryTurnIn = questRollbackSvc.turnInAndClaimReward({ questId: 'q_atomic_rollback_check' });
  assert.equal(retryTurnIn.ok, true);
  assert.equal(questRollbackSvc.hasClaimedReward('q_atomic_rollback_check', 's1'), true);
  assert.equal(questRollbackSvc.getQuestState('q_atomic_rollback_check').status, 'COMPLETED');

  // C. Full-Bag ClaimBox Overflow -> Free Space -> Idempotent Withdrawal (0 item loss, 0 duplication)
  const tightInv = new InventoryService({ defaultMaxSlots: 1 });
  const claimBox = new ClaimBoxService();
  const rewardGrant = new RewardGrantService({
    inventoryService: tightInv,
    claimBoxService: claimBox,
    defaultWorldId: worldId,
  });
  const questSvc = new QuestService({
    worldId,
    rewardGrantService: rewardGrant,
  });

  const traveler = makeTestPassport('full_bag_hero', '林松弦');
  rewardGrant.registerPassport(traveler);

  // Fill the single inventory slot completely
  const fillRes = tightInv.addItems(traveler.passportId, [{ id: 'ration_bread', quantity: 99 }]);
  assert.equal(fillRes.ok, true);
  assert.equal(tightInv.getInventory(traveler.passportId).length, 1);

  questSvc.registerQuest({
    id: 'q_old_tailor_shears',
    title: '老裁缝的最后一单',
    stages: [
      {
        id: 'final',
        objectives: [{ id: 'deliver_cloth', type: 'talk', targetId: 'npc_tailor_marta', requiredCount: 1 }],
        rewards: {
          rareRewards: ['rew_lif_t4_old_tailor_brass_shears'],
        },
      },
    ],
  });
  questSvc.acceptQuest({ questId: 'q_old_tailor_shears', actorId: traveler.passportId });
  questSvc.applyEvent({ type: 'talk', actorId: traveler.passportId, payload: { npcId: 'npc_tailor_marta' } });

  const turnInFull = questSvc.turnInAndClaimReward({
    commandId: 'cmd_turnin_shears_1',
    questId: 'q_old_tailor_shears',
    actorId: traveler.passportId,
    recipientPassportId: traveler.passportId,
    targetPassport: traveler,
    recipientDisplayName: '林松弦',
  });
  assert.equal(turnInFull.ok, true);
  assert.equal(turnInFull.data.rewardReceipts.length, 1);
  const shearsReceipt = turnInFull.data.rewardReceipts[0];
  assert.equal(shearsReceipt.deliveryTarget, 'claim_box');
  assert.ok(isValidIdentityId(shearsReceipt.grantedInstanceId, 'instance'));

  // Idempotent command replay returns identical receipt without adding a second ClaimBox entry
  const replayTurnIn = questSvc.turnInAndClaimReward({
    commandId: 'cmd_turnin_shears_1',
    questId: 'q_old_tailor_shears',
    actorId: traveler.passportId,
    recipientPassportId: traveler.passportId,
  });
  assert.equal(replayTurnIn.ok, true);
  assert.equal(replayTurnIn.idempotentReplay, true);

  const pendingEntries = claimBox.listEntries(traveler.passportId, { status: 'pending' });
  assert.equal(pendingEntries.length, 1);
  const claimEntryId = pendingEntries[0].claimEntryId;
  assert.equal(pendingEntries[0].reason, 'inventory_full');
  assert.equal(pendingEntries[0].itemInstance.instanceId, shearsReceipt.grantedInstanceId);

  // Attempting withdrawal while bag is STILL full must keep entry pending (0 item loss!)
  const prematureClaim = claimBox.claimEntry({
    recipientPassportId: traveler.passportId,
    claimEntryId,
    targetPassport: traveler,
    inventoryService: tightInv,
    targetActorId: traveler.passportId,
  });
  assert.equal(prematureClaim.ok, false);
  assert.equal(prematureClaim.code, 'INVENTORY_STILL_FULL');
  assert.equal(claimBox.listEntries(traveler.passportId, { status: 'pending' }).length, 1);

  // Free the bag slot, then withdraw -> succeeds and preserves exact instanceId & ProvenanceStamp!
  tightInv.removeItems(traveler.passportId, [{ id: 'ration_bread', quantity: 99 }]);
  const withdrawOk = claimBox.claimEntry({
    recipientPassportId: traveler.passportId,
    claimEntryId,
    targetPassport: traveler,
    inventoryService: tightInv,
    targetActorId: traveler.passportId,
  });
  assert.equal(withdrawOk.ok, true);
  assert.equal(withdrawOk.idempotentReplay, false);
  assert.equal(withdrawOk.entry.status, 'claimed');
  assert.equal(
    tightInv.hasItem(traveler.passportId, { instanceId: shearsReceipt.grantedInstanceId }),
    true
  );

  // Repeating withdrawal 5 times must be strictly idempotent (0 duplicate items!)
  for (let i = 0; i < 5; i += 1) {
    const dupWithdraw = claimBox.claimEntry({
      recipientPassportId: traveler.passportId,
      claimEntryId,
      targetPassport: traveler,
      inventoryService: tightInv,
      targetActorId: traveler.passportId,
    });
    assert.equal(dupWithdraw.ok, true);
    assert.equal(dupWithdraw.idempotentReplay, true);
  }
  assert.equal(tightInv.getInventory(traveler.passportId).length, 1);
});

test('W8-B6-09.3: 4-player co-op world_unique contention & alt-passport room re-entry mint strictly 1 entity + 4 witness discovery records', () => {
  const worldId = createWorldId({ deterministicSeed: 'world_coop_four_party_03' });
  const invService = new InventoryService({ defaultMaxSlots: 16 });
  const rewardService = new RewardGrantService({
    inventoryService: invService,
    defaultWorldId: worldId,
    defaultTrustDomain: 'friends',
  });

  const p1 = makeTestPassport('coop_p1', '艾林');
  const p2 = makeTestPassport('coop_p2', '陆潮生');
  const p3 = makeTestPassport('coop_p3', '莱拉');
  const p4 = makeTestPassport('coop_p4', '索林');
  const alt5 = makeTestPassport('coop_alt5', '刷物小号');

  for (const p of [p1, p2, p3, p4, alt5]) {
    rewardService.registerPassport(p);
  }

  // Case A: 4 players click simultaneously on a world_unique boss drop (`rew_wpn_t3_saltflat_glassray_spear`)
  const oppSpear = createEncounterId({ deterministicSeed: 'enc_saltflat_glassray_hunt' });
  const clickOutcomes = [p1, p2, p3, p4].map((p) =>
    rewardService.grant({
      worldId,
      opportunityId: oppSpear,
      stageId: 'boss_slain',
      rewardSlotId: 'apex_drop_1',
      recipientPassportId: p.passportId,
      recipientActorId: p.passportId,
      targetPassport: p,
      recipientDisplayName: p.identity.name,
      rewardDefinitionId: 'rew_wpn_t3_saltflat_glassray_spear',
      allowWitnessFallback: true,
      witnessCommemorativeRewardId: 'rew_ttl_t1_harbor_seasoned_captain',
    })
  );

  const entityWinners = clickOutcomes.filter((o) => !o.isWitnessRecord && o.receipt.grantScope === 'world_unique');
  const witnesses = clickOutcomes.filter((o) => o.isWitnessRecord === true);
  assert.equal(entityWinners.length, 1, 'Strictly 1 world-unique spear entity may be minted');
  assert.equal(witnesses.length, 3, 'Remaining 3 party members receive shared witness records');
  assert.equal(entityWinners[0].receipt.recipientPassportId, p1.passportId);

  // Verify all 4 participants recorded the discovery in their DiscoveryCodex
  for (const p of [p1, p2, p3, p4]) {
    const codex = rewardService.getDiscoveryCodex(p.passportId);
    assert.ok(codex);
    assert.equal(
      codex.discoveredRewardDefinitionIds.includes('rew_wpn_t3_saltflat_glassray_spear'),
      true
    );
  }
  // Verify only p1 holds the physical spear in inventory
  assert.equal(invService.getItemCount(p1.passportId, 'rew_wpn_t3_saltflat_glassray_spear'), 1);
  assert.equal(invService.getItemCount(p2.passportId, 'rew_wpn_t3_saltflat_glassray_spear'), 0);
  assert.equal(invService.getItemCount(p3.passportId, 'rew_wpn_t3_saltflat_glassray_spear'), 0);
  assert.equal(invService.getItemCount(p4.passportId, 'rew_wpn_t3_saltflat_glassray_spear'), 0);

  // Case B: Swapping to alt5 and attempting to claim (even via a different stageId/opportunity!) produces 0 entities
  const altAttemptSameOpp = rewardService.grant({
    worldId,
    opportunityId: oppSpear,
    stageId: 'boss_slain',
    rewardSlotId: 'apex_drop_1',
    recipientPassportId: alt5.passportId,
    recipientActorId: alt5.passportId,
    rewardDefinitionId: 'rew_wpn_t3_saltflat_glassray_spear',
  });
  assert.equal(altAttemptSameOpp.ok, false);
  assert.equal(altAttemptSameOpp.code, 'WORLD_UNIQUE_ALREADY_CLAIMED');
  assert.equal(invService.getItemCount(alt5.passportId, 'rew_wpn_t3_saltflat_glassray_spear'), 0);

  const altAttemptSidePortal = rewardService.grant({
    worldId,
    opportunityId: createEncounterId({ deterministicSeed: 'enc_different_side_portal' }),
    stageId: 'alternate_exit',
    rewardSlotId: 'apex_drop_2',
    recipientPassportId: alt5.passportId,
    recipientActorId: alt5.passportId,
    rewardDefinitionId: 'rew_wpn_t3_saltflat_glassray_spear',
  });
  assert.equal(altAttemptSidePortal.ok, false);
  assert.equal(altAttemptSidePortal.code, 'WORLD_UNIQUE_ALREADY_CLAIMED');

  // Case C: QuestService 4-player party turn-in via `partyParticipantPassportIds` + save/restore persistence
  const questSvc = new QuestService({ worldId, rewardGrantService: rewardService });
  questSvc.registerQuest({
    id: 'q_deepwell_compass_expedition',
    title: '深井风向勘测',
    stages: [
      {
        id: 'final',
        objectives: [{ id: 'survey', type: 'interact', targetId: 'deepwell_wind_shaft', requiredCount: 1 }],
        rewards: {
          rareRewards: [
            {
              rewardDefinitionId: 'rew_rel_t4_deepwell_lantern_compass',
              witnessCommemorativeRewardId: 'rew_ttl_t4_deepwell_pathfinder',
            },
          ],
        },
      },
    ],
  });
  questSvc.acceptQuest({ questId: 'q_deepwell_compass_expedition', actorId: p2.passportId });
  questSvc.applyEvent({ type: 'interact', payload: { entityId: 'deepwell_wind_shaft' } });

  const partyTurnIn = questSvc.turnInAndClaimReward({
    questId: 'q_deepwell_compass_expedition',
    actorId: p2.passportId,
    recipientPassportId: p2.passportId,
    designatedWinnerPassportId: p2.passportId,
    partyParticipantPassportIds: [p1.passportId, p2.passportId, p3.passportId, p4.passportId],
    passportsById: {
      [p1.passportId]: p1,
      [p2.passportId]: p2,
      [p3.passportId]: p3,
      [p4.passportId]: p4,
    },
  });
  assert.equal(partyTurnIn.ok, true);
  assert.equal(partyTurnIn.data.partyOutcomeSummaries[0].mintedUniqueEntityCount, 1);
  assert.equal(partyTurnIn.data.partyOutcomeSummaries[0].witnessRecords.length, 4);
  assert.equal(invService.getItemCount(p2.passportId, 'rew_rel_t4_deepwell_lantern_compass'), 1);
  assert.equal(invService.getItemCount(p1.passportId, 'rew_rel_t4_deepwell_lantern_compass'), 0);

  // Restore into a brand-new QuestService + RewardGrantService pair and verify alt5 still cannot re-farm!
  const savedQuests = questSvc.serialize();
  const savedRewards = rewardService.serialize();
  const restoredRewardSvc = new RewardGrantService({ inventoryService: invService, defaultWorldId: worldId });
  restoredRewardSvc.restore(savedRewards);
  const restoredQuestSvc = new QuestService({ worldId, rewardGrantService: restoredRewardSvc });
  restoredQuestSvc.registerQuest({
    id: 'q_deepwell_compass_expedition',
    title: '深井风向勘测',
    stages: [{ id: 'final', objectives: [], rewards: { rareRewards: ['rew_rel_t4_deepwell_lantern_compass'] } }],
  });
  restoredQuestSvc.restore(savedQuests);

  const postRestoreFarm = restoredQuestSvc.turnInAndClaimReward({
    questId: 'q_deepwell_compass_expedition',
    actorId: alt5.passportId,
    recipientPassportId: alt5.passportId,
  });
  assert.equal(postRestoreFarm.ok, false);
  assert.equal(postRestoreFarm.code, 'WORLD_UNIQUE_ALREADY_CLAIMED');
});

test('W8-B6-09.4: Offspring lineage separation, immutable provenance custody transfers, and MechanicAffix anti-recursion + V19_ANTI_INFLATION_CAPS', () => {
  const worldId = createWorldId({ deterministicSeed: 'world_lineage_and_affix_04' });
  const rewardService = new RewardGrantService({
    defaultWorldId: worldId,
    defaultWorldName: '翡翠林盟边域',
    defaultWorldSeed: 'CINDER-3318-BOUGH',
  });

  const ownerA = makeTestPassport('owner_a', '伊芙');
  const ownerB = makeTestPassport('owner_b', '罗恩');
  const ownerC = makeTestPassport('owner_c', '凯兰');
  rewardService.registerPassport(ownerA);
  rewardService.registerPassport(ownerB);
  rewardService.registerPassport(ownerC);

  // 1. Grant original world_unique White-Eared Reedhorn Fawn & breed 2nd-generation offspring
  const parentGrant = rewardService.grantFromEncounter({
    opportunityId: 'opp_reedhorn_sanctuary',
    recipientPassportId: ownerA.passportId,
    recipientDisplayName: '伊芙',
    rewardDefinitionId: 'rew_lif_t3_white_eared_reedhorn_fawn',
    acquiredGameDay: 12,
  });
  assert.equal(parentGrant.ok, true);
  const parentStamp = parentGrant.receipt.provenance;
  assert.equal(parentStamp.isOffspring, false);
  assert.equal(parentStamp.inheritsWorldUnique, true);

  // Missing required production constraints must be rejected
  const unmetBreed = rewardService.deriveOffspringOrCraftedCopy({
    parentProvenance: parentStamp,
    breederPassportId: ownerA.passportId,
    breederDisplayName: '伊芙',
    fulfilledConstraints: ['pasture_feed_upkeep'], // missing breeding_season_cooldown
  });
  assert.equal(unmetBreed.ok, false);
  assert.equal(unmetBreed.code, 'PRODUCTION_CONSTRAINTS_UNMET');

  // Fulfilled constraints produce a valid lineage_descendant offspring that NEVER inherits world_unique
  const offspringRes = rewardService.deriveOffspringOrCraftedCopy({
    parentProvenance: parentStamp,
    breederPassportId: ownerA.passportId,
    breederDisplayName: '伊芙',
    fulfilledConstraints: ['pasture_feed_upkeep', 'breeding_season_cooldown'],
    acquiredGameDay: 45,
  });
  assert.equal(offspringRes.ok, true);
  assert.notEqual(offspringRes.offspringInstanceId, parentStamp.instanceId);
  assert.deepEqual(offspringRes.provenance.parentInstanceIds, [parentStamp.instanceId]);
  assert.equal(offspringRes.provenance.isOffspring, true);
  assert.equal(offspringRes.provenance.inheritsWorldUnique, false);
  assert.equal(offspringRes.classification.provenanceClass, 'lineage_descendant');
  assert.equal(validateProvenanceStamp(offspringRes.provenance).ok, true);
  assert.equal(validateTextHygiene(offspringRes.formattedSummary.text).ok, true);

  // Non-breedable world-unique tool must reject copying (`breedableOrCraftable: false`)
  const shearsGrant = rewardService.grantFromEncounter({
    opportunityId: 'opp_tailor_shears_origin',
    recipientPassportId: ownerA.passportId,
    recipientDisplayName: '伊芙',
    rewardDefinitionId: 'rew_lif_t4_old_tailor_brass_shears',
  });
  const illegalCopy = rewardService.deriveOffspringOrCraftedCopy({
    parentProvenance: shearsGrant.receipt.provenance,
    breederPassportId: ownerA.passportId,
    fulfilledConstraints: ['rare_fabric_supply', 'workbench_craft_time', 'artisan_commission_demand'],
  });
  assert.equal(illegalCopy.ok, false);
  assert.equal(illegalCopy.code, 'NOT_BREEDABLE_OR_CRAFTABLE');

  // 2. Custody Transfer: original provenance fields stay 100% immutable across multi-hop trades
  const luteGrant = rewardService.grantFromEncounter({
    opportunityId: 'opp_freeport_luthier_masterpiece',
    recipientPassportId: ownerA.passportId,
    recipientDisplayName: '伊芙',
    rewardDefinitionId: 'rew_lif_t4_freeport_luthier_cedar_lute',
    acquiredGameDay: 30,
  });
  assert.equal(luteGrant.ok, true);
  const origProvSnapshot = JSON.parse(JSON.stringify(luteGrant.portableItem.provenance));

  const trade1 = rewardService.transferItemCustody(luteGrant.portableItem, {
    toPassportId: ownerB.passportId,
    toDisplayName: '罗恩',
    gameDay: 36,
  });
  assert.equal(trade1.ok, true);
  const trade2 = rewardService.transferItemCustody(trade1.portableItem, {
    toPassportId: ownerC.passportId,
    toDisplayName: '凯兰',
    gameDay: 42,
  });
  assert.equal(trade2.ok, true);

  const finalProv = trade2.provenance;
  assert.equal(validateProvenanceStamp(finalProv).ok, true);
  assert.equal(finalProv.originWorldId, origProvSnapshot.originWorldId);
  assert.equal(finalProv.originWorldName, origProvSnapshot.originWorldName);
  assert.equal(finalProv.originSeedDigest, origProvSnapshot.originSeedDigest);
  assert.equal(finalProv.sourceEncounterId, origProvSnapshot.sourceEncounterId);
  assert.equal(finalProv.firstOwnerPassportId, ownerA.passportId);
  assert.equal(finalProv.firstOwnerDisplayName, '伊芙');
  assert.equal(finalProv.acquiredGameDay, 30);
  assert.equal(finalProv.currentOwnerDisplayName, '凯兰');
  assert.equal(finalProv.transferHistory.length, 2);

  const summary = formatProvenanceSummary(finalProv);
  assert.equal(validateTextHygiene(summary.text).ok, true);
  assert.equal(summary.text.includes(' \u00b7 '), false);

  // Bound items (`bind_on_acquire`) cannot be traded
  const boundCompanionItem = {
    instanceId: parentStamp.instanceId,
    definitionId: 'rew_lif_t3_white_eared_reedhorn_fawn',
    quantity: 1,
    binding: 'bind_on_acquire',
    lifecycleState: 'BOUND',
    originTrustDomain: 'personal',
    provenance: parentStamp,
  };
  const illegalTrade = rewardService.transferItemCustody(boundCompanionItem, {
    toPassportId: ownerB.passportId,
    toDisplayName: '罗恩',
  });
  assert.equal(illegalTrade.ok, false);
  assert.equal(illegalTrade.code, 'ITEM_BOUND_NON_TRADABLE');

  // 3. MechanicAffix limits (1 core + 2 support, exclusiveGroup, anti-recursion <= 2, V19_ANTI_INFLATION_CAPS)
  assert.deepEqual(V19_ANTI_INFLATION_CAPS, RULES_ANTI_INFLATION_CAPS);
  assert.equal(MECHANIC_AFFIX_LIMITS.maxCoreAffixesPerItem, 1);
  assert.equal(MECHANIC_AFFIX_LIMITS.maxSupportAffixesPerItem, 2);
  assert.equal(MECHANIC_AFFIX_LIMITS.maxTriggerDepth, 2);

  const affixReg = rewardService.mechanicAffixRegistry;

  // Reject unapproved arbitrary effectId injection
  assert.throws(
    () =>
      affixReg.register({
        affixId: 'afx_malicious_eval',
        triggerEvent: 'on_hit',
        conditionId: 'cond_any',
        effectId: 'eff_unapproved_arbitrary_exec',
        oncePerTurn: true,
        internalCooldown: 1,
        exclusiveGroup: 'malicious',
        budgetCost: 1,
        maxTriggerDepth: 1,
      }),
    /UNAPPROVED_EFFECT_ID/
  );

  // Reject > 1 core mechanic affix on a single item
  const twoCores = affixReg.validateItemAffixLoadout([
    'afx_companion_ward_echo',
    'afx_saltwind_surface_shift',
  ]);
  assert.equal(twoCores.ok, false);
  assert.equal(twoCores.errors.some((e) => e.code === 'TOO_MANY_CORE_AFFIXES'), true);

  // Reject conflicting exclusiveGroup on a single item (`terrain_stride`)
  const sameGroup = affixReg.validateItemAffixLoadout([
    'afx_shallow_stride',
    'afx_marsh_reed_vault',
  ]);
  assert.equal(sameGroup.ok, false);
  assert.equal(sameGroup.errors.some((e) => e.code === 'EXCLUSIVE_GROUP_CONFLICT'), true);

  // Valid 1 core + 2 support loadout passes cleanly
  const validLoadout = affixReg.validateItemAffixLoadout([
    'afx_cinder_bell_parry',
    'afx_shallow_stride',
    'afx_ember_surface_linger',
  ]);
  assert.equal(validLoadout.ok, true);
  assert.equal(validLoadout.coreCount, 1);
  assert.equal(validLoadout.supportCount, 2);

  // Runtime trigger guard blocks self-trigger recursion, depth > 2, and twice-in-one-turn firing
  const guard = new MechanicAffixTriggerGuard(affixReg);
  const hop1 = guard.tryTrigger({
    actorId: 'actor_hero_1',
    affixId: 'afx_companion_ward_echo',
    eventType: 'on_ally_protected',
    currentDepth: 1,
  });
  assert.equal(hop1.allowed, true);

  // Self-retrigger inside causal chain -> blocked
  const selfLoop = guard.tryTrigger({
    actorId: 'actor_hero_1',
    affixId: 'afx_companion_ward_echo',
    eventType: 'on_ally_protected',
    ...hop1.nextContext,
  });
  assert.equal(selfLoop.allowed, false);
  assert.equal(selfLoop.reasonCode, 'SELF_TRIGGER_RECURSION_BLOCKED');

  // Valid hop 2 -> allowed (depth === 2)
  const hop2 = guard.tryTrigger({
    actorId: 'actor_hero_1',
    affixId: 'afx_saltwind_surface_shift',
    eventType: 'on_elemental_surface_contact',
    ...hop1.nextContext,
  });
  assert.equal(hop2.allowed, true);
  assert.equal(hop2.depth, 2);

  // Hop 3 -> blocked (`MAX_TRIGGER_DEPTH_EXCEEDED`, depth === 3 > 2)
  const hop3 = guard.tryTrigger({
    actorId: 'actor_hero_1',
    affixId: 'afx_shallow_stride',
    eventType: 'on_move_enter_shallow_water',
    ...hop2.nextContext,
  });
  assert.equal(hop3.allowed, false);
  assert.equal(hop3.reasonCode, 'MAX_TRIGGER_DEPTH_EXCEEDED');

  // Same-turn re-fire -> blocked by oncePerTurn
  const sameTurnRetry = guard.tryTrigger({
    actorId: 'actor_hero_1',
    affixId: 'afx_companion_ward_echo',
    eventType: 'on_ally_protected',
    currentDepth: 1,
  });
  assert.equal(sameTurnRetry.allowed, false);
  assert.equal(sameTurnRetry.reasonCode, 'ONCE_PER_TURN_EXHAUSTED');

  // CombatMathAndAffixLootV10 bounded evaluation clamps stacked affixes strictly within V19_ANTI_INFLATION_CAPS
  const evalV20 = evaluateBoundedMechanicAffixBonusesV20({}, [
    {
      affixId: 'afx_test_a',
      exclusiveGroup: 'grp_atk_1',
      oncePerTurn: true,
      internalCooldown: 1,
      budgetCost: 3,
      maxTriggerDepth: 2,
      statModifiers: { attackBonus: 3, damageBonus: 4, acBonus: 3, spellDcBonus: 2, critChanceBonusPct: 10, poiseBreakTotal: 40 },
    },
    {
      affixId: 'afx_test_b_same_group_weaker',
      exclusiveGroup: 'grp_atk_1',
      oncePerTurn: true,
      internalCooldown: 1,
      budgetCost: 1,
      maxTriggerDepth: 1,
      statModifiers: { attackBonus: 3, damageBonus: 5 },
    },
    {
      affixId: 'afx_test_c_other_group',
      exclusiveGroup: 'grp_atk_2',
      oncePerTurn: true,
      internalCooldown: 1,
      budgetCost: 3,
      maxTriggerDepth: 2,
      statModifiers: { attackBonus: 3, damageBonus: 4, acBonus: 4, spellDcBonus: 3, critChanceBonusPct: 12, poiseBreakTotal: 45 },
    },
    {
      affixId: 'afx_test_illegal_self_loop',
      exclusiveGroup: 'grp_bad',
      oncePerTurn: true,
      internalCooldown: 1,
      budgetCost: 2,
      maxTriggerDepth: 2,
      selfTriggerAllowed: true,
      statModifiers: { attackBonus: 3 },
    },
  ]);

  assert.deepEqual(evalV20.suppressedAffixIds, ['afx_test_b_same_group_weaker']);
  assert.deepEqual(evalV20.rejectedAffixIds, ['afx_test_illegal_self_loop']);
  assert.equal(evalV20.bonuses.attackBonus, RULES_ANTI_INFLATION_CAPS.maxCombinedUpgradeAttackBonus);
  assert.equal(evalV20.bonuses.damageBonus, RULES_ANTI_INFLATION_CAPS.maxCombinedUpgradeDamageBonus);
  assert.equal(evalV20.bonuses.acBonus, RULES_ANTI_INFLATION_CAPS.maxShieldAndCoreAcBonus);
  assert.equal(evalV20.bonuses.spellDcBonus, RULES_ANTI_INFLATION_CAPS.maxWeaponSpellDcBonus);
  assert.equal(evalV20.bonuses.critChanceBonusPct, RULES_ANTI_INFLATION_CAPS.maxCritChanceBonusPct);
  assert.equal(evalV20.bonuses.poiseBreakTotal, RULES_ANTI_INFLATION_CAPS.maxPoiseBreakTotal);
});

test('W8-B6-09.5: Zero static circular imports and 0 errors / 0 warnings under strict copy & IP gate', () => {
  const entryFiles = [
    'src/domain/rewards/index.js',
    'src/domain/rewards/RewardGrantService.js',
    'src/domain/rewards/ClaimBoxService.js',
    'src/domain/rewards/MechanicAffixRegistry.js',
    'src/domain/quests/QuestService.js',
    'src/domain/quests/index.js',
  ].map((rel) => path.resolve(REPO_ROOT, rel));

  const importRegex = /\bimport\s+(?:[^'"]*?\s+from\s+)?['"](\.[^'"]+)['"]/g;
  const adj = new Map();

  const collectGraph = (absFile) => {
    if (adj.has(absFile) || !fs.existsSync(absFile)) return;
    const content = fs.readFileSync(absFile, 'utf8');
    const deps = [];
    let m;
    while ((m = importRegex.exec(content)) !== null) {
      let target = path.resolve(path.dirname(absFile), m[1]);
      if (!fs.existsSync(target) && fs.existsSync(`${target}.js`)) {
        target = `${target}.js`;
      }
      deps.push(target);
    }
    adj.set(absFile, deps);
    for (const dep of deps) collectGraph(dep);
  };

  for (const f of entryFiles) collectGraph(f);

  const visiting = new Set();
  const visited = new Set();
  const cycles = [];

  const dfs = (node, stack) => {
    visiting.add(node);
    for (const next of adj.get(node) || []) {
      if (visiting.has(next)) {
        cycles.push([...stack, next].map((p) => path.relative(REPO_ROOT, p)).join(' -> '));
      } else if (!visited.has(next)) {
        dfs(next, [...stack, next]);
      }
    }
    visiting.delete(node);
    visited.add(node);
  };

  for (const f of entryFiles) {
    if (!visited.has(f)) dfs(f, [f]);
  }
  assert.deepEqual(cycles, [], `Detected static import cycles: ${cycles.join('; ')}`);

  // Strict copy & IP gate check
  const rawJson = execFileSync(
    process.execPath,
    [
      path.join(REPO_ROOT, 'scripts/engineering/check-copy-and-ip.mjs'),
      '--json',
      'src/domain/rewards',
      'src/domain/quests/QuestService.js',
      'tests/wp/W8-B6-09',
    ],
    { cwd: REPO_ROOT, encoding: 'utf8' }
  );
  const report = JSON.parse(rawJson);
  assert.equal(report.errorCount, 0, `Copy/IP errors: ${JSON.stringify(report.issues)}`);
  assert.equal(report.warnCount, 0, `Copy/IP warnings: ${JSON.stringify(report.issues)}`);
});
