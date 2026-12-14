/**
 * @file src/domain/worldevents/index.js
 * Public barrel exports for Wave 8 world warfront, periodic calamity tide,
 * and zero-combat relief & postwar rebuild evolution domain services.
 */

export {
  WARFRONT_SETPIECE_PACK_ID,
  WARFRONT_CAMPAIGN_KINDS,
  WARFRONT_EVOLUTION_STAGES,
  WARFRONT_STAGE_LABELS_ZH,
  NON_COMBAT_SLOW_LIFE_ACTIVITIES,
  C8_WARFRONT_SETPIECE_MANIFEST,
  NON_COMBAT_CONTRIBUTION_CATALOG,
  evaluatePlayerWarfrontProtection,
  WarfrontAndCalamityDirector,
  default,
} from './WarfrontAndCalamityDirector.js';
