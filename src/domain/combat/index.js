/**
 * @file src/domain/combat/index.js
 * Public barrel exports for the authoritative D&D 5e combat domain service.
 */

export { CombatService, createCombatService } from './CombatService.js';
export {
  TurnProgressionCoordinator,
  createTurnProgressionCoordinator,
  TURN_PHASES,
  TURN_ADVANCE_CODES,
  formatCanonicalTurnId
} from '../../combat/TurnProgressionCoordinator.js';
export {
  BG3CombatEngine,
  TacticalCombatEngine,
  METERS_PER_TACTICAL_CELL,
  FEET_PER_TACTICAL_CELL,
  METERS_PER_FOOT,
  metersToTacticalFeet,
  tacticalFeetToMeters,
  metersToTacticalCells,
  tacticalCellsToMeters,
  syncCombatantMovementBudget
} from '../../rules/DnD5eCombatAndSpells.js';
