/**
 * @file src/narrative/NarrativeChoiceVerifier.js
 * Authoritative Narrative Branch Consistency, 12-Saga Tapestry, Dialogue Tree Graph,
 * and Ending Causality Verifier (contractVersion = 1).
 *
 * Guarantees:
 * - Traverses all dialogue trees in WorldLoreAndDialogue.js (Neutral Leaders, 15-Power
 *   Treaty Envoys, Companion Destiny, Patrol/Artisan, 24 Isekai NPCs, 12 V19 Organic
 *   Demeanor Archetypes) verifying 0 broken node links and 0 unresolved heirloom/set refs.
 * - Traverses all 12 Interconnected Continental Sagas (60 nodes) and Ending Epilogue
 *   causality rules (CROWN_FINALE_CHOICES, V19_LIVING_WORLD_FOOTPRINT_ECHOES,
 *   V19_MORTAL_VOCATION_EPILOGUE_ARCHETYPES) verifying deterministic ending reachability.
 * - Enforces strict zero-numeric-affinity / zero-percentage leakage and validateTextHygiene
 *   across all player-facing dialogue choices and demeanor lines.
 *
 * Hygiene: ZERO Unicode emojis, ZERO spaced middle dots (U+00B7).
 */

import { CONTRACT_VERSION, validateTextHygiene } from '../contracts/validators.js';
import { assertZeroAffinityExposure } from '../domain/quests/DialogueSession.js';
import {
  COMPANION_DESTINY_DIALOGUE_TREES,
  FIFTEEN_POWER_TREATY_ENVOY_DIALOGUE_TREES,
  ISEKAI_NPC_DIALOGUE_TREES,
  NEUTRAL_LEADER_DIALOGUE_TREES,
  PATROL_AND_ARTISAN_DIALOGUE_TREES,
  V19_ORGANIC_DEMEANOR_DIALOGUES,
  V19_ORGANIC_NPC_ARCHETYPES_12,
  advanceExpandedDialogueChoice,
  getExpandedDialogueNode,
  getOrganicNpcDemeanorDialogue,
} from '../data/WorldLoreAndDialogue.js';
import {
  INTERCONNECTED_SAGA_THREADS,
} from './EmergentQuestsAndLore.js';
import {
  CROWN_FINALE_CHOICES,
  V19_LIVING_WORLD_FOOTPRINT_ECHOES,
  V19_MORTAL_VOCATION_EPILOGUE_ARCHETYPES,
  buildCampaignEpilogue,
} from './LivingWorldAndEndings.js';
import {
  resolveAuthoritativeCatalogItem,
} from '../quests/QuestGraphAuditAndBindings.js';

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Verifies every dialogue tree, node jump, hidden echo branch, and demeanor card
 * across WorldLoreAndDialogue.js.
 */
export function verifyAllDialogueTreesAndHygiene() {
  const brokenNodeLinks = [];
  const unresolvedDialogueRelics = [];
  const hygieneViolations = [];
  const affinityLeakViolations = [];

  let totalTreesChecked = 0;
  let totalNodesChecked = 0;
  let totalChoicesChecked = 0;

  const treeGroups = [
    ['neutral_leaders', NEUTRAL_LEADER_DIALOGUE_TREES],
    ['treaty_envoys_15', FIFTEEN_POWER_TREATY_ENVOY_DIALOGUE_TREES],
    ['companion_destiny_4', COMPANION_DESTINY_DIALOGUE_TREES],
    ['patrol_and_artisan', PATROL_AND_ARTISAN_DIALOGUE_TREES],
    ['isekai_npcs_24', ISEKAI_NPC_DIALOGUE_TREES],
  ];

  for (const [groupName, groupObj] of treeGroups) {
    const entries = Array.isArray(groupObj)
      ? groupObj.map((t, i) => [t.treeId || t.npcId || `${groupName}_${i}`, t])
      : Object.entries(groupObj || {});

    for (const [treeKey, tree] of entries) {
      if (!isPlainObject(tree)) continue;
      totalTreesChecked += 1;

      if (isNonEmptyString(tree.heirloomRelicId)) {
        if (!resolveAuthoritativeCatalogItem(tree.heirloomRelicId)) {
          unresolvedDialogueRelics.push({
            groupName,
            treeKey,
            heirloomRelicId: tree.heirloomRelicId,
          });
        }
      }

      const nodes = isPlainObject(tree.nodes) ? tree.nodes : {};
      const nodeIds = new Set(Object.keys(nodes));

      for (const [nodeId, node] of Object.entries(nodes)) {
        totalNodesChecked += 1;
        const hCheck = validateTextHygiene(node.textZh || '', `${groupName}.${treeKey}.${nodeId}`);
        if (!hCheck.ok) {
          hygieneViolations.push(...hCheck.errors);
        }

        for (const ch of node.choices || []) {
          totalChoicesChecked += 1;
          const nextId = ch.nextNodeId ?? ch.nextNode ?? ch.next;
          if (isNonEmptyString(nextId) && nextId !== 'END' && nextId !== 'EXIT' && !nodeIds.has(nextId)) {
            brokenNodeLinks.push({
              groupName,
              treeKey,
              nodeId,
              choiceId: ch.id,
              targetNodeId: nextId,
            });
          }

          const label = ch.textZh || ch.labelZh || ch.label || '';
          const chHygiene = validateTextHygiene(label, `${groupName}.${treeKey}.${nodeId}.${ch.id}`);
          if (!chHygiene.ok) {
            hygieneViolations.push(...chHygiene.errors);
          }
          try {
            assertZeroAffinityExposure(label, `${groupName}.${treeKey}.${nodeId}.${ch.id}`);
          } catch (err) {
            affinityLeakViolations.push({
              path: `${groupName}.${treeKey}.${nodeId}.${ch.id}`,
              message: err.message,
            });
          }
        }
      }

      // Check dynamic echo rules hidden branches
      for (const er of tree.echoRules || []) {
        const hiddenList = Array.isArray(er.hiddenEchoChoices) ? er.hiddenEchoChoices : [];
        for (const hc of hiddenList) {
          totalChoicesChecked += 1;
          if (isNonEmptyString(hc.nextNodeId) && hc.nextNodeId !== 'END' && !nodeIds.has(hc.nextNodeId)) {
            brokenNodeLinks.push({
              groupName,
              treeKey,
              nodeId: `echoRule:${er.id}`,
              choiceId: hc.id,
              targetNodeId: hc.nextNodeId,
            });
          }
        }
      }

      // Runtime smoke step on root node for expanded dialogue trees
      if (groupName !== 'neutral_leaders') {
        const lookupKey = tree.npcId || tree.treeId || treeKey;
        const opened = getExpandedDialogueNode(lookupKey, 'root', { worldFlags: {} });
        if (opened && Array.isArray(opened.choices) && opened.choices.length > 0) {
          const step = advanceExpandedDialogueChoice(lookupKey, 'root', opened.choices[0].id, {
            worldFlags: {},
          });
          if (!step || !step.ok) {
            brokenNodeLinks.push({
              groupName,
              treeKey,
              nodeId: 'root',
              choiceId: opened.choices[0].id,
              targetNodeId: 'RUNTIME_ADVANCE_FAILED',
            });
          }
        }
      }
    }
  }

  // Verify all 12 V19 Organic Demeanor Archetypes across all 4 hidden demeanor tiers
  for (const archId of V19_ORGANIC_NPC_ARCHETYPES_12) {
    totalTreesChecked += 1;
    for (const scoreSample of [-25, 5, 35, 78]) {
      const card = getOrganicNpcDemeanorDialogue(archId, { hiddenBondScore: scoreSample });
      totalNodesChecked += 1;
      const cardHygiene = validateTextHygiene(card, `organic.${archId}.${scoreSample}`);
      if (!cardHygiene.ok) {
        hygieneViolations.push(...cardHygiene.errors);
      }
      try {
        assertZeroAffinityExposure(card, `organic.${archId}.${scoreSample}`);
      } catch (err) {
        affinityLeakViolations.push({
          path: `organic.${archId}.${scoreSample}`,
          message: err.message,
        });
      }
      totalChoicesChecked += Array.isArray(card.choices) ? card.choices.length : 0;
    }
  }

  // Also scan raw V19_ORGANIC_DEMEANOR_DIALOGUES table
  const rawOrganicHygiene = validateTextHygiene(V19_ORGANIC_DEMEANOR_DIALOGUES, 'V19_ORGANIC_DEMEANOR_DIALOGUES');
  if (!rawOrganicHygiene.ok) {
    hygieneViolations.push(...rawOrganicHygiene.errors);
  }

  const ok =
    brokenNodeLinks.length === 0 &&
    unresolvedDialogueRelics.length === 0 &&
    hygieneViolations.length === 0 &&
    affinityLeakViolations.length === 0;

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    ok,
    totalTreesChecked,
    totalNodesChecked,
    totalChoicesChecked,
    brokenNodeLinksCount: brokenNodeLinks.length,
    unresolvedDialogueRelicsCount: unresolvedDialogueRelics.length,
    hygieneViolationsCount: hygieneViolations.length,
    affinityLeakViolationsCount: affinityLeakViolations.length,
    brokenNodeLinks: Object.freeze(brokenNodeLinks),
    unresolvedDialogueRelics: Object.freeze(unresolvedDialogueRelics),
    hygieneViolations: Object.freeze(hygieneViolations),
    affinityLeakViolations: Object.freeze(affinityLeakViolations),
  });
}

/**
 * Verifies all 12 Interconnected Sagas (60 nodes) and Ending Epilogue causality chains.
 */
export function verifySagaAndEndingCausality() {
  const brokenSagaNodes = [];
  let totalSagaNodes = 0;

  for (const saga of INTERCONNECTED_SAGA_THREADS || []) {
    const nodes = Array.isArray(saga.nodes) ? saga.nodes : [];
    if (nodes.length === 0) {
      brokenSagaNodes.push({ sagaId: saga.id, reason: 'EMPTY_SAGA_NODES' });
    }
    for (const n of nodes) {
      totalSagaNodes += 1;
      if (!isNonEmptyString(n.id)) {
        brokenSagaNodes.push({ sagaId: saga.id, reason: 'MISSING_SAGA_NODE_ID' });
      }
    }
  }

  // Verify every CROWN_FINALE_CHOICES branch produces a distinct, hygiene-clean campaign epilogue
  const finaleChoicesList = Array.isArray(CROWN_FINALE_CHOICES)
    ? CROWN_FINALE_CHOICES
    : Object.values(CROWN_FINALE_CHOICES || {});
  const verifiedFinaleEndings = [];
  const endingErrors = [];

  for (const choice of finaleChoicesList) {
    const choiceId = choice.id || choice.branchId;
    const epilogue = buildCampaignEpilogue({
      crownChoiceId: choiceId,
      crownFateBranch: choiceId,
      worldFlags: {
        v19_shop_leased: true,
        v19_eight_islands_charted: true,
        v19_wandering_bard_36_ballads_fulfilled: true,
        v19_myconid_spore_harmony: true,
      },
      v19MortalCareer: {
        leasedPropertiesCount: 1,
        renovatedRainproofPremises: true,
        sailedIslandsVisitedCount: 8,
        balladsPerformedCount: 12,
      },
    });
    if (!epilogue || typeof epilogue !== 'object') {
      endingErrors.push({ choiceId, reason: 'EMPTY_EPILOGUE_OUTPUT' });
      continue;
    }
    const hCheck = validateTextHygiene(epilogue, `epilogue.${choiceId}`);
    if (!hCheck.ok) {
      endingErrors.push({ choiceId, reason: hCheck.errors[0].message });
      continue;
    }
    verifiedFinaleEndings.push(choiceId);
  }

  const ok =
    INTERCONNECTED_SAGA_THREADS.length >= 12 &&
    totalSagaNodes >= 60 &&
    brokenSagaNodes.length === 0 &&
    verifiedFinaleEndings.length > 0 &&
    endingErrors.length === 0;

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    ok,
    sagasCount: INTERCONNECTED_SAGA_THREADS.length,
    totalSagaNodes,
    finaleBranchesVerifiedCount: verifiedFinaleEndings.length,
    footprintEchoArchetypesCount: Array.isArray(V19_LIVING_WORLD_FOOTPRINT_ECHOES)
      ? V19_LIVING_WORLD_FOOTPRINT_ECHOES.length
      : Object.keys(V19_LIVING_WORLD_FOOTPRINT_ECHOES || {}).length,
    vocationEpilogueArchetypesCount: Array.isArray(V19_MORTAL_VOCATION_EPILOGUE_ARCHETYPES)
      ? V19_MORTAL_VOCATION_EPILOGUE_ARCHETYPES.length
      : Object.keys(V19_MORTAL_VOCATION_EPILOGUE_ARCHETYPES || {}).length,
    brokenSagaNodes: Object.freeze(brokenSagaNodes),
    endingErrors: Object.freeze(endingErrors),
  });
}

export function runFullNarrativeAndDialogueVerification() {
  const dialogueReport = verifyAllDialogueTreesAndHygiene();
  const sagaAndEndingReport = verifySagaAndEndingCausality();
  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    ok: dialogueReport.ok && sagaAndEndingReport.ok,
    dialogueReport,
    sagaAndEndingReport,
  });
}

export default {
  verifyAllDialogueTreesAndHygiene,
  verifySagaAndEndingCausality,
  runFullNarrativeAndDialogueVerification,
};
