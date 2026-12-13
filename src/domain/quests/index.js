/**
 * @file src/domain/quests/index.js
 * Public barrel exports for authoritative QuestService and DialogueSession.
 */

export {
  QuestService,
  createQuestService,
  normalizeObjectiveKind
} from './QuestService.js';

export {
  DialogueSession,
  createDialogueSession,
  assertZeroAffinityExposure
} from './DialogueSession.js';
