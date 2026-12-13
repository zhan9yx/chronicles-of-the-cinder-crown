/**
 * @file src/contracts/Combat.d.ts
 * Authoritative D&D 5e combat movement and action adjudication contracts.
 *
 * Ownership semantics:
 * - CombatService is the SOLE authority for turn budgets, movement range,
 *   opportunity attacks, spell slot consumption, damage rolls, and HP deltas.
 * - Presentation / animation layers MUST consume CombatMoveResult and
 *   CombatActionResult verbatim; animations may never overshoot adjudicated positions.
 */

import type { Vec3 } from './Spatial.js';
import type { DomainEvent } from './Events.js';

export type CombatActionCost = 'action' | 'bonus' | 'reaction' | 'free' | 'movement';

export interface OpportunityAttackOutcome {
  attackerId: string;
  attackerName: string;
  hit: boolean;
  critical?: boolean;
  damage: number;
  damageType?: string;
}

export interface DamageRollBreakdown {
  damageType: string;
  rawTotal: number;
  appliedTotal: number;
  resisted?: boolean;
  vulnerable?: boolean;
  immune?: boolean;
  formula?: string;
}

export interface SavingThrowResult {
  targetId: string;
  ability: 'STR' | 'DEX' | 'CON' | 'INT' | 'WIS' | 'CHA';
  dc: number;
  roll: number;
  modifier: number;
  total: number;
  success: boolean;
}

export interface ConditionDelta {
  targetId: string;
  conditionId: string;
  operation: 'added' | 'refreshed' | 'removed';
  durationRounds?: number;
}

export interface CombatantBudgetSnapshot {
  actorId: string;
  hp: number;
  maxHp: number;
  actionsRemaining: number;
  bonusActionsRemaining: number;
  reactionsRemaining: number;
  moveRemainingMeters: number;
  baseMoveSpeedMeters: number;
  concentratingOn?: string | null;
}

export interface CombatMoveResultSuccess {
  ok: true;
  actorId: string;
  fromPos: Vec3;
  position: Vec3;
  floorId: number;
  movedMeters: number;
  moveCostMeters: number;
  difficultTerrain: boolean;
  moveRemainingMeters: number;
  interruptedByDowned?: boolean;
  triggeredConditions?: ConditionDelta[];
  opportunityCount: number;
  opportunityResults: OpportunityAttackOutcome[];
  committedRevision: number;
  events?: DomainEvent[];
}

export interface CombatMoveResultFailure {
  ok: false;
  code:
    | 'ACTOR_INCAPACITATED'
    | 'INSUFFICIENT_MOVEMENT'
    | 'ELEVATION_EXCEEDED'
    | 'PATH_BLOCKED'
    | 'NOT_ACTORS_TURN'
    | 'OUT_OF_COMBAT'
    | 'INVALID_DESTINATION';
  reason: string;
  actorId: string;
  position: Vec3;
  floorId: number;
  moveRemainingMeters: number;
  requiredMoveCostMeters?: number;
  committedRevision: number;
}

/**
 * Authoritative combat movement result consumed by movement animation and HUD.
 */
export type CombatMoveResult = CombatMoveResultSuccess | CombatMoveResultFailure;

export interface CombatActionResultSuccess {
  ok: true;
  actorId: string;
  actionId: string;
  actionCost: CombatActionCost;
  targetIds: string[];
  targetPoint?: Vec3 | null;
  hit?: boolean;
  critical?: boolean;
  damageRolls: DamageRollBreakdown[];
  totalDamage: number;
  totalHealing: number;
  savingThrows: SavingThrowResult[];
  appliedConditions: ConditionDelta[];
  consumedSpellSlotLevel?: number | null;
  consumedResourceKey?: string | null;
  consumedResourceAmount?: number;
  moveOutcome?: CombatMoveResult | null;
  budgetAfter: CombatantBudgetSnapshot;
  committedRevision: number;
  events: DomainEvent[];
}

export interface CombatActionResultFailure {
  ok: false;
  code:
    | 'ACTOR_INCAPACITATED'
    | 'NOT_ACTORS_TURN'
    | 'ACTION_UNAVAILABLE'
    | 'INSUFFICIENT_SPELL_SLOT'
    | 'INSUFFICIENT_CLASS_RESOURCE'
    | 'INSUFFICIENT_MOVEMENT'
    | 'TARGET_OUT_OF_RANGE'
    | 'NO_LINE_OF_SIGHT'
    | 'INVALID_TARGET'
    | 'UNKNOWN_ACTION';
  reason: string;
  actorId: string;
  actionId: string;
  budgetAfter: CombatantBudgetSnapshot;
  committedRevision: number;
  events: [];
}

/**
 * Authoritative combat action resolution result.
 */
export type CombatActionResult = CombatActionResultSuccess | CombatActionResultFailure;
